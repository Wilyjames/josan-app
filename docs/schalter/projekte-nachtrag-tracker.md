# Interrupteur `read_from["projekte:nachtrag_tracker"] = "an"` (T51, M1)

12.11.2026. Premier wagon : **W1** (M1.ba-14, branche `m1/t51-w1-1112`), « le projet dans le Wochenplan ». Plan : `docs/T51-W1-PLAN.md`.
État : **AUS partout** (aucune entrée). Aucune migration.
Les wagons suivants de T51 qui prennent la même clé s'ajoutent à la liste « Ce que l'interrupteur change ».

## Ce que l'interrupteur change (W1)
- **Kasten du Wochenplan** : à côté du champ Projekt-Nr., une pastille.
  - Elle affiche « 📁 <Projekt> · Los <Titel> », ou « · ohne Los ».
  - Elle affiche « ⚠ Projekt-Nr. mehrdeutig » quand deux Lose ou plus répondent, avec la liste des Lose possibles, et elle n'est alors pas cliquable (décision M1, E3).
  - Un clic ouvre Projekte sur ce projet, à sa liste NACHTRÄGE.
  - Elle n'apparaît qu'avec le droit `projekte`.
- **Filtres du Wochenplan** : une facette « Projekt / Los » après « Kunde ».
  - Options : par projet (alle Lose), par Los, ohne Los, ohne Projekt, mehrdeutig.
  - Les Einsätze sans Los restent visibles sous « alle Lose ».
- **Règle** : `src/modules/projekte/einsatzProjekt.js` `einsatzProjektLos`. Elle cherche le Los d'abord, par `los.projektNr`, puis l'appartenance d'aujourd'hui (`gehoertZuProjekt`).

## Ce que l'interrupteur change (W4, M1.ba-13, m1/t51-w4-1112)
- Onglet **Alarm-Zentrale** (`src/modules/projekte/components/TrackerAlarm.jsx`, monté par W2) : un bloc par Los, Handlungsbedarf, positions par % Rest.
- Cloches LV : `LvWaechter` appelle `lvAlarmeTracker` (trackerAlarm.js) au lieu de `lvAlarme`. Préfixe, type et destinataires sont les mêmes. Étages : jetzt (wichtig), jetzt-erschoepft (kritisch), laeuft « NT läuft – nachfassen » (wichtig), prognose (info). Pas de cloche « gesamt » (E7).
- AUS : `lvAlarme` à l'identique (banc t51-w4-glocke-aus), onglet null. Aucune migration.

## Ce qu'il ne change pas
- Aucun droit, aucune écriture.
- Aucun calcul de budget, d'Ist ni de paie. `gehoertZuProjekt` et `projektIst` sont intacts (décision M1, E1 : NON).
- La recherche ordinaire de Projekte garde son chemin : seule une cible portant `extra.oeffnen = "nachtraege"` ouvre le projet.

## AUS = l'écran d'aujourd'hui, à l'identique
- La pastille et la facette rendent `null` avant toute lecture : la liste des projets n'est pas lue.
- `filters.projekt` n'est jamais posé : `hasFilter`, la règle de la grille et le compteur « Filter · n » se réduisent aux expressions d'avant (banc de parité).

## Hôte (App.jsx, interdit au wagon)
FAUTE F1 à F6 envoyée à A.chef-uniques : six **remplacements** de lignes, sans insertion, App.jsx reste à 22520 lignes. Le texte exact est dans `docs/T51-W1-FAUTE-APP.json`.
Sans la FAUTE, l'interrupteur AN ne montre rien dans le Wochenplan : les composants ne sont pas montés.

## Allumer
```sql
update public.app_config set value = value || '{"projekte:nachtrag_tracker": "an"}'::jsonb where key = 'read_from';
```
Ordre : FAUTE posée, train, staging AN, coup d'œil, prod AN. Gestes d'A.

## Éteindre (retour en arrière)
Retirer la valeur : le cache se relit en 5 minutes, sans redéploiement.

## Bancs
`src/__tests__/t51-w1-1112/` (vitest, rendu superficiel, aucun navigateur) :
- `einsatz-projekt-los` : C1–C13 et E3 ;
- `projekt-filter` ;
- `chip-facette-aus-an` ;
- `app-faute-und-paritaet` : la FAUTE s'applique, la syntaxe passe, parité AUS, ProjekteBereich, `gehoertZuProjekt` inchangé.
