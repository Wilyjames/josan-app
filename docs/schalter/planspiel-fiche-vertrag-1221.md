# planspiel:fiche_vertrag_1221 — Planspiel : sous « Stand » de chaque fiche, le contrôle des contrats et le temps de calcul (C3, 21.12.2026, ordre n°138, lot L13 P-FICHE-VERTRAG)

**Clé** : `read_from["planspiel:fiche_vertrag_1221"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/planspiel1215/host/ficheVertrag1221.js` (`ficheVertragAn`), appelée par `host/leser.js#ficheLeser` (`ficheVertragSpaet`, « Jetzt » seulement ; `host/appDaten.jsx` est figé par ses bancs de lignes).
**Retour** : « aus » ou absente → rien n'est chargé ni lu, `ficheLeser` rend la même fonction qu'hier : fiches identiques à l'octet. Aucune donnée écrite.

**Pourquoi** : ordre n°138 du Chef ; la carte `docs/plan-1217/compte3/PLANSPIEL-CARTE-CONCEPT-1221.md` classe §16.3 (contrats de données : moteur sans écran) et §16.4 (calcul et performance : « nicht gemessen ») en MANQUE.

**Profil** : tous les profils qui ouvrent le Planspiel (mêmes fiches). Seulement des mots : aucun chiffre, aucun nom, aucun montant, aucun identifiant, aucune donnée de paie.

## Ce que fait la clé AN

Planspiel › une fiche (onglet « Was ist das? ») › juste sous « Stand » (la lecture part avec celle de l'hôte ; tant qu'elle n'est pas arrivée, la fiche d'hier ; puis la ville est repeinte) :

- **Vertragsprüfung der Woche** (§16.3) : le contrôle des contrats de données de tous les ensembles de la Lage (`v2/anschluss/vertragEcht.js#lageVertragAlle` : Einsätze, Quellen, Zuordnungen, Material-Slots, Szenarien, Entscheidungen, Messungen), sur le calcul de la semaine réelle que l'app a déjà fait (`v2/anschluss/echt.js#lauf` sur l'état du relais `appStand`, comme les Quartiere E5). Par ensemble : « vollständig », « unvollständig (es fehlt: …) », « keine Einträge » ou « nicht gelesen ». Lecture : `concept:v2_vertrag_alle_1220` ; AUS → « nicht gelesen · Lesung aus ».
- **Vertragspriorität** : « steht im Kundenvertrag (Projekte): nicht gelesen » — le contrat client vit dans Projekte (refusé, décision du Chef).
- **Rechenzeit der Woche** (§16.4) : le temps du calcul de la semaine, mesuré à l'ouverture (« unter einer Sekunde », « einige Sekunden », « länger als zehn Sekunden ») ; déjà calculé → « aus dem Zwischenspeicher, nicht neu gerechnet » ; rien à calculer → « nicht gemessen ».
- **Neu gerechnet** (§16.4) : avec `concept:v2_teil_neuberechnung_1220` AN, ce que le dernier calcul a refait et repris (Personal, Fahrzeuge, Betten, Material) ; AUS → « nicht gelesen · Lesung aus ».
- Données réelles seulement (`concept:v2_echte_daten_1217` AN) ; sinon « nicht gelesen ».

## Empfehlung

**Empfehlung: an** — après relecture des captures (`docs/plan-1217/compte3/captures-planspiel-fiche-vertrag-1221/`). Avec `concept:v2_vertrag_alle_1220` AN (ordre n°112) ; `concept:v2_teil_neuberechnung_1220` pour la ligne « Neu gerechnet ».

## Rückweg

Clé à « aus » : effet immédiat. Retrait complet : supprimer `host/ficheVertrag1221.js` et son banc, les 2 lignes de `host/leser.js` marquées « L13 » (import et `return`), cette fiche. (Pas de ligne dans `src/modules/v2/pilot/plan.js` : son banc `pilot-173-174` n'y admet que les clés concept-v2-* et une liste d'exceptions écrite dans le banc ; règle repli : le banc n'est pas modifié.)

## Bancs

`src/modules/planspiel1215/host/__tests__/fiche-vertrag-1221.test.js` (UTC et Europe/Berlin) : AUS = même lecteur, rien chargé ; lecture : données réelles AUS / aucun état / lecture tombée → « nicht gelesen » ; clés de lecture AUS → « Lesung aus » ; temps mesuré (horloge injectée), cache ; enveloppe : lignes sous « Stand », fiche intacte, aucun chiffre ; moteur réel sans lecture → « nicht gelesen ».

## Standardwerte

Seuils de mots du temps de calcul : une seconde, dix secondes (lisibilité). Aucun prix, aucune durée métier.
