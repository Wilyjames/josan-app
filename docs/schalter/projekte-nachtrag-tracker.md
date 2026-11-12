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

---

## Ce que l'interrupteur change (W3, M1.ba-15, branche `m1/t51-w3-1112`, plan `docs/T51-W3-PLAN.md`)
- **Registre « Nachträge » du Tracker**, en lecture seule, dans un projet, au-dessus des cartes « Nachträge » (`ProjekteBereich.jsx:1072`).
  - D'abord l'« Übersicht je Los », puis une ligne par Nachtrag × position (colonnes B–O du tableur).
  - Filtres Los, Status et Position ; une pastille par Los ; un groupe « ohne Los » (E16) ; la ligne d'aide ; les storniert masqués.
  - Les gestes (statut, motif, PDF, Bearbeiten) restent sur les cartes.
- **Règle** : `src/modules/projekte/trackerStatus.js`. C'est la seule table des statuts app → tableur (§A.1) : `pruefung` = Entwurf, et beantragt offen = `eingereicht` seul.
- AUS : le registre n'est pas monté, et l'écran reste celui d'aujourd'hui.
- **E16 · le Los obligatoire à la création** (décision du propriétaire, définitive ; attribué par M1 à 11:00Z). Dans le formulaire « Nachtrag frei erfassen » (`ProjekteBereich.jsx`, l.1041 et l.1053-1056) :
  - sous AN, un choix du Los (`TrackerLosWahl.jsx`) apparaît ;
  - tant qu'aucun Los du projet n'est choisi, le bouton « Erfassen » reste grisé, avec le message `losPflicht` (`trackerStatus.js`) ;
  - le Nachtrag créé porte `ref: lv:<losId>`.
- Sous AUS, l'appel au dépôt reste identique et la création sans Los reste possible. Le dépôt (`nachtragErfassen`) reste permissif : aucun geste n'est retiré.
- Les Nachträge détectés (`ProjekteBereich.jsx:346`) ne passent pas par ce formulaire. Ils vont, comme les anciens Nachträge, dans le groupe « ohne Los », qui reste visible.

Hors interrupteur, mais **neutre** sur toutes les données d'aujourd'hui (E4) :
- `nachtragMengenDesLos` (`lvLose.js:111`) compte `positionen[].mengeGenehmigt` quand la clé existe. Clé absente : la Menge demandée, comme avant. Aucun Nachtrag d'aujourd'hui n'a cette clé.
- `projekteRepository.nachtragStatus(…, { mengenGenehmigt })` la pose au pas « genehmigt ». La commande `nachtragEinreichen` (`src/lib/befehle.metier.js`) ne la transmet pas encore (FAUTE à A.chef-lib), donc aucun appel de l'app ne la pose aujourd'hui.

Bancs W3 (`src/modules/projekte/__tests__/`) :
- `t51-w3-register` : AUS (non monté, `an={false}` → rien, LV identique) et AN ;
- `t51-w3-uebersicht-je-los` : B-REG-010…013, E1, E2, E16 ;
- `t51-w3-menge-genehmigt` : E4, E5, la porte ;
- `t51-w3-statuskarte` : la table des statuts ;
- `t51-w3-los-pflicht` : E16, AUS création sans Los identique, AN refus avec message, « ohne Los » visible.
