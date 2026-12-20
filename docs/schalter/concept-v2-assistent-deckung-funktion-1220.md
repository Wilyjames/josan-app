# concept:v2_assistent_deckung_funktion_1220 — V2 · Assistent « Personal einstellen? » : le déficit en journées-personnes par fonction de la semaine montrée (compte 3, 20.12.2026, concept 15.3 l. 1176, 15-29)

**Clé** : `read_from["concept:v2_assistent_deckung_funktion_1220"] = "an"` — AUS par défaut (absente). Lue par `src/modules/v2/anschluss/assistentDeckungFunktion1220.js` (`deckungFunktionAn`). Aucune migration, aucune écriture, aucun appel réseau.

**Retour** : clé absente, illisible ou ≠ "an" → `deckungFunktionLesen` rend null sans rien lire, l'Assistent garde `deckung: welt.deckung || null` comme avant : identique à l'octet.

**Profil** : jedes Profil, das die Ansicht „plan“ hat. Ein Profil ohne diese Ansicht (z. B. MA) erhält dieselbe Ablehnung wie vorher ; kein Planspiel.

## Pourquoi
15.3, exemple « Dois-je recruter 53 personnes ? » : « La semaine 51 affiche un déficit estimé de 53 journées-personnes par fonction. Les six postes ouverts ont été contrôlés par bloc. » (15-29). Avant : l'hôte de l'Assistent ne fournit jamais `welt.deckung`, donc en réel « Deckung je Funktion nicht gelesen », toujours.

## Ce que fait la clé
- La Deckung de la semaine MONTRÉE (KW et année ISO de son lundi) est prise SEULEMENT dans un calcul déjà fait par le client, jamais recalculée ici (la prévision V1 `bedarfsprognose` tire la paie : ni importée, ni copiée) :
  ① `welt.abdeckung` si l'hôte la fournit (forme `abdeckung4Wochen`) ;
  ② sinon la carte « Abdeckung » du Wochenplan déjà calculée dans la session (`lib/hotfixChiffresEinsatz1215.js` `planAbdeckungLetzte`, déposée sous `hotfix:chiffres_einsatz_1215` AN).
- Lue : « N Personentage fehlen rechnerisch · KW 51 · nach Funktion » (chiffre `motor` dans le cadre), une ligne « Je Funktion (KW 51/2026): SIPO 30 · SAKRA 23 Personentage », les journées incertaines, et la source (« Quelle: Prognose des Wochenplans », « teilweise gemessen » si la prévision l'est). Les postes contrôlés par bloc restent ceux du V1 (déjà dans la réponse).
- Pas de calcul déjà fait, autre semaine, prévision non mesurée ou en cours : « nicht gelesen », et la lecture qui manque est dite : « Deckung je Funktion nicht gelesen: die Prognose für KW 51/2026 ist hier noch nicht berechnet (erst im Wochenplan) ». Jamais une autre semaine, jamais 0 à la place.
- Un `welt.deckung` déjà fourni par un hôte reste tel quel.
- Aucun nom de personne, aucun montant, aucune paie, aucune ville, aucun motif d'absence.

## Ce qui reste « nicht gelesen »
Tant que le Wochenplan n'a pas été ouvert dans la session (ou si `hotfix:chiffres_einsatz_1215` est AUS), et tant que l'hôte de l'Assistent (AssistentFrage, épinglé) ne passe pas `welt.abdeckung` : « nicht gelesen ». BESOIN : un hôte non épinglé qui dépose la prévision déjà calculée (le domaine « Vorausblick » de l'Assistent la calcule déjà pour lui-même).

## Empfehlung
**Empfehlung: an** (Lesen ohne Schreiben), avec `concept:v2_assistent_1218`.

## Rückweg
Clé retirée → même réponse qu'avant.

## À allumer avec
`concept:v2_assistent_1218`, `concept:v2_echte_daten_1217`, `hotfix:chiffres_einsatz_1215` (source ②).

## Fichiers
`src/modules/v2/anschluss/assistentDeckungFunktion1220.js` (neuf), `src/modules/v2/anschluss/assistent.js` (1 import, 4 points dans `einstellenV2`), `src/modules/v2/pilot/plan.js` (1 ligne), `src/modules/v2/anschluss/__tests__/c3-assistent-deckung-funktion-1220.test.js`. `gedaechtnis/einstellen.js` : inchangé (0 ligne).

## Bancs
`c3-assistent-deckung-funktion-1220.test.js` : AUS = JSON identique à la référence clé absente calculée à l'exécution (5 questions × 4 mondes dont prévision fournie et carte du Wochenplan déposée ; « aus », « AN », lecteur illisible, lecteur du domaine), 0 lecture de la carte sous AUS ; AN = déficit par fonction de la semaine montrée, source dite, « nicht gelesen » avec la lecture manquante, autre semaine refusée, `welt.deckung` de l'hôte gardé, KW ISO aux bords d'année, module pur.

## Standardwerte
Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.**
