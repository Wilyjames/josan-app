# concept:v2_szenarien_echt_1219 — V2 · « Szenarien · Was willst du wissen? » auf der echten Woche (concept 10.3 l. 783 ; 8.1 l. 570-587 ; compte 3, lot K-SZENARIEN-ECHT)

**Clé** : `read_from["concept:v2_szenarien_echt_1219"] = "an"` — AUS par défaut (absente). Livrée AUS (clé neuve, 19.12.2026, branche `c3/szenarien-echt-1219`). Aucune migration.
**Profil** : jedes Büro-Profil mit der Zwilling-Steuerung (Reiter „Szenarien“). Namen sieht, wer sie auch im Wochenplan sieht (Namenspforte `anschluss/sicht.js`). Der Mitarbeiter hat diesen Bildschirm nicht (kein Planspiel, keine Steuerung).
**Rückweg** : clé absente, illisible ou ≠ "an", OU `concept:v2_echte_daten_1217` ≠ "an" (règle : aucun écran concept:v2_* AN sans echte_daten AN) → `V2Szenarien` (`src/modules/v2/ansicht/zwilling/V2Zwilling.jsx`) suit son chemin d'hier, à l'octet : l'avant est CALCULÉ au moment du banc ② : l'arbre testé moins nos 2 blocs de `V2Zwilling.jsx` (liste fermée `_szenarienEchtLot.js`, chaque bloc exactement une fois, sinon « NON PROUVÉ ») ; aucun sha ni empreinte figée.

## Pourquoi
INVENTAIRE-A-PROGRAMMER l.50 (ordre n°12 du Chef) : l'écran « Szenarien » ne calculait que sur une COPIE FICTIVE (`ansicht/choix/choixWelt.js` → `kriseWelt.js`, fiche `concept-v2-ecran-szenarien-1218.md` « monde d'exercice »). Concept 10.3 : « une seule entrée… le premier choix est la question métier » ; bandeau permanent *Simulation · keine Änderungen am Einsatzplan*.

## AUS (défaut)
L'app d'hier. Les clés d'exercice (`concept:v2_ecran_szenarien_1218`, modi) gardent leur rôle et RESTENT ÉTEINTES : cette clé n'en a pas besoin et ne les lit pas.

## AN
Dans le Reiter „Szenarien“ de la Zwilling-Steuerung, à la place de l'écran d'exercice : « Was willst du wissen? », le bandeau, quatre questions, puis la réponse sur la SEMAINE RÉELLE déjà chargée par l'app (`anschluss/appStand.js`, clé `concept:v2_echte_daten_1217`) :
- **Jemand fällt aus** : on choisit une personne inscrite cette semaine ; le moteur `resilienz/fragilitaet.js entfernen` (appelé, jamais modifié) dit, Schicht par Schicht (Baustelle + jour), si un Ersatz existe, ce qui manque (« 1 × 100 SI »), les heures touchées, et les sources non lues. Si le plan réel contient déjà une double affectation, le moteur ne peut pas replier : l'écran le DIT avec la personne et le jour (« Im Plan ist jemand doppelt eingeteilt (…) »), rien n'est calculé à sa place.
- **Ein Fahrzeug fällt weg** : on choisit un véhicule lu du Fuhrpark ; les verdicts réels (`anschluss/echt.js echteVerdikte`) sont comparés à ceux d'une COPIE de l'état sans ce véhicule ; seules les Schichten qui se dégradent sont dites (« zu bestätigen → nicht möglich »). Fuhrpark non lu → « Fuhrpark: nicht gelesen ».
- **Neue Baustelle** : « noch nicht angeschlossen » — aucune saisie inventée (la carte réelle est le lot K-TEAM-ECRAN).
- **Ziel suchen** : renvoie au Reiter „Ziele“ (quatre objectifs sur le plan réel, clé `concept:v2_ziel_echt_1218`).
Les personnes sont nommées par la règle des noms de V2 (`anschluss/namenSicht.js namenFuer`) : un profil du bureau lit le vrai nom (Stammdaten) ; un Mitarbeiter lirait « Du » pour lui seul et « eine Person » pour tout autre (il n'a de toute façon pas la Zwilling-Steuerung) ; jamais l'id ni le Kürzel technique. Plan non déposé → « Wochenplan: nicht gelesen ». Aucun identifiant technique en texte, aucun montant, aucune paie, aucun `<select>`, aucun px, aucun nouveau CSS.

## Standardwerte (valeurs par défaut)
Aucune valeur réglable. La semaine est celle affichée au Wochenplan, sinon celle du jour (Berlin) — `anschluss/echt.js wocheWaehlen`. Rien n'est supposé : une source absente est « nicht gelesen ».

## Ce que la clé ne fait PAS
Rien n'est écrit, envoyé, réservé ni planifié : la copie de l'état ne retourne jamais à l'app (banc ⑤ : état gelé en profondeur, identique après). Aucun droit ajouté. Aucun fichier épinglé touché. Les clés d'exercice R3 restent éteintes.

## Preuve
`src/__tests__/c3-szenarien-echt-1219/szenarien-echt-1219.test.jsx` — ① la clé ; ② AUS à l'octet (avant calculé, sans empreinte, + rendu identique clé absente/« aus »/« AN », avec et sans R3/echte) ; ③ AN : question d'abord, bandeau, 4 questions, aucune Übung, plan absent = « nicht gelesen » ; ④ modèle sur le monde de banc inventé (Ausfall, double affectation dite + contre-épreuve, Fahrzeug weg, Fuhrpark non lu) ; ⑤ aucune écriture ; ⑥ source. 27/27 UTC et Europe/Berlin sous le surveillant de paie ; mutation (clé forcée) : 5 rouges.

## Empfehlung: an
Avec `concept:v2_echte_daten_1217` (déjà « an » en prod). Donne au bureau les deux questions de perturbation sur le plan réel, sans aucune donnée inventée ; hors R3.
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Ne lit ni paie ni montant ; ni projet.
**Rückweg** : `update public.app_config set value = value - 'concept:v2_szenarien_echt_1219' where key = 'read_from';`
