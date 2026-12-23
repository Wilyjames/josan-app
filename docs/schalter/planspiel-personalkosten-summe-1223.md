# Schalter `planspiel:personalkosten_summe_1223` — A5, 23.12.2026

**Clé** : `app_config.read_from["planspiel:personalkosten_summe_1223"] = "an"`. Absente ou autre valeur : AUS, tout est comme avant. **Livrée éteinte.** Lue par le serveur et par l'app.

## Ce qu'elle change
Les profils du bureau hors direction qui lisent tout le Planspiel (`planspiel:alles_lesen_1223` et le droit `planspiel.lesen`) voient les Kosten d'une Baustelle avec les Personalkosten, si **chaque mois fini** est porté par au moins **trois personnes payées** (A6, `20261223550000`). L'année en cours s'arrête au dernier mois fini : « Personalkosten bis November 2026: … », jamais comme les coûts de l'année. Sinon : « Personalkosten: nicht einzeln gezeigt », sans montant.
La Geschäftsführung et l'Administrator : rien ne change. Hors du Planspiel : rien ne change.

## Ce qui ne sort jamais du serveur
Un nom, un taux, une heure, le nombre de personnes, une somme sous trois personnes, la somme d'un mois (l'année moins les mois montrés donnerait le mois caché), les seaux sans Baustelle (Büro, absences).

## Ordre
1. Migrations `20261223540100` puis `20261223550000`, toujours les deux (après `20261223149100` ; le droit vient de `20261223160000`). 540100 seule laisse lire la paie d'un jour : ne jamais allumer sans 550000. 2. L'app. 3. La clé.
4. Chaque mois fini doit être déposé avec son nombre de personnes (`_koepfe`) : à sa clôture, ou quand une personne qui a le droit ouvre la Rentabilität de ce mois. **D'ici là, tout reste « nicht einzeln gezeigt ».**

## Limites
- La somme est une photo : elle a l'âge du dernier dépôt, comme chez la Geschäftsführung.
- Un mois fini se corrige encore jusqu'à sa clôture : qui note la somme avant et après voit la correction.
- Un mois avec des Schichten et sans dépôt : « nicht hinterlegt », jamais une somme trop petite.

**Retour / Rückweg** : `update public.app_config set value = value - 'planspiel:personalkosten_summe_1223' where key = 'read_from';` Complet : l'inverse de 550000, puis celui de 540100. Bancs : `personalkosten-summe-pglite.test.js`, `a5-personalkosten-summe-1223.test.js`.
