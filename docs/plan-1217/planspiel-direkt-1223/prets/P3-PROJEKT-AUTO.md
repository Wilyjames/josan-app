# P3-PROJEKT-AUTO · l'automatisation des projets

**PRÊT, lot 1** · `c4/app-projekt-auto-1223` @ 70ffe8f138b · base 3ad4ba9ac80 (h96d, fusionnée) · clé `vernetzung:wirkung_projekte_1217`, **éteinte** · `vernetzung:wirkung_lohn_1217` reste éteinte.

## Pourquoi la clé n'était pas allumée
Elle était écartée par une règle « Projekte manuell ». Le Chef a dit ensuite qu'il n'avait jamais refusé cela, et le demande aujourd'hui. **Mais l'allumer hier aurait mal fini.** Le plafond des projets est levé en production et le niveau par défaut est 4 :
- **aucun déclencheur n'existait** pour les projets (0 sur 38) : l'utile ne partait jamais ;
- des suites auraient créé des ordres **vides**, qui échouent après 24 h ;
- d'autres auraient proposé **en double** un Nachtrag ou une Dokumentation qui venait d'être faite ;
- deux postes ouverts pouvaient exécuter le même ordre ; un poste sans le droit le faisait échouer pour tous.

## Ce qui se passera quand COORD2 l'allumera
Il faut un poste du bureau ouvert avec le droit « nachtrag » (standard : master, Geschäftsführung, Projektmanager). Contrôle toutes les 5 min au plus.
1. **Mehrleistung « gemeldet » d'un projet connu → un Nachtrag « erfasst » à 0 €**, comme le bouton « Als Nachtrag erfassen ». Visible dans « Aufträge des Zwillings », 24 h pour dire non, puis fait. « Rückgängig » remet tout comme avant, sauf si une personne y a déjà mis un montant ou l'a fait avancer.
2. **Nachtrag « erfasst » avec montant et Nachweis → demande « in Prüfung »**. Toujours après un Ja, jamais seul. Retour à la main : « zurück zu erfasst ».
3. **Les cas déjà ouverts partent aussi**, au premier passage : un ordre par cas.

**Ne se passera pas :** aucun mail, rien vers l'Auftraggeber, aucun montant, aucune demande au client, aucune décision, aucune facture, aucune paie. Aucune cloche nouvelle.
Aushang, Dossier, Schichten depuis la Projektierung : toujours à la main, car il faut l'écran ouvert.

## Pour poser, dans cet ordre
1. La version de l'app.
2. `20261223420000` : un seul poste exécute. **Obligatoire** : sans elle, les ordres des projets attendent et rien n'est écrit.
3. `20261223421000` : niveau 4 pour les Nachträge, 3 pour la Prüfung. Après `20261222124200`. Sans elle, le point 1 attend un Ja, ou reste une proposition.
4. Lire d'abord, en lecture seule :
   `select ablauf_id, stufe, gesetzt_von is not null as von_mensch from zwilling_ablauf_stufe where ablauf_id = 'projekte.ablauf.nachtragKreislauf';`
   et compter les Mehrleistungen « gemeldet » : c'est le nombre d'ordres du premier jour.
5. Allumer en staging, puis en production.

**Attention :** un ordre garde le niveau de sa naissance. Poser 421000 **avant** d'allumer, sinon les premiers cas restent des propositions.
**Retour :** enlever la clé, puis les deux inverses (421000, puis 420000). Un Nachtrag déjà créé reste.

## Tests
- **Joués, verts :** 84 avec PGlite (UTC), dont le monde entier des migrations et les vraies portes ; 118 autres (Berlin) ; build bon. Avant la fusion de h96d : 1 742 passages verts (499 + 876 + 164 + 203) chez les voisins (Vernetzung, Nachträge, V2, page du direct, gardes des migrations), certains bancs comptés deux fois.
- **Rouges déjà là sur la base c8df5beecde, pas de moi :** `nach-vollstaendig` (2, la 20261223120000 manque dans la liste) et `wirkung-v6-pglite` ① (705 contre 700).
- **Pas joués :** l'app montée avec de vrais clics, staging, la grande série. **Pas de capture** : aucun écran ne change, sauf une phrase, « Keine Berechtigung für diesen Schritt. », si l'on clique sans le droit.
- Les bancs PGlite sont hors de la suite ordinaire ; je les ai lancés avec une configuration à part, hors du dépôt.

## Pour les autres
- **Z5-SERVER :** la réservation existe ici (`zwilling_auftrag_reservieren`). Elle vaut pour les gestes marqués `reservieren`, donc les projets. Pour tous les domaines : retirer cette condition dans `ausfuehren.js`, ne pas refaire la fonction.
- **P1-PROJEKTE :** j'ai ajouté `mehrleistungWiederOeffnen` dans `nachtragTerrainRepository.js` et un numéro de réouverture dans `nachtragTerrain.js`.
- `auto-max-bauen.mjs` : 124200 est figée sur son gel, son texte n'a pas changé.

Trouvés 7 · corrigés 7 · restants 0. Tableau : `inventaire/P3-PROJEKT-AUTO.md`.
