# Schalter `planspiel:personalkosten_summe_1223` — A5, 23.12.2026

**Clé** : `app_config.read_from["planspiel:personalkosten_summe_1223"] = "an"`. Absente ou autre valeur : AUS, tout est comme avant. **Livrée éteinte.** Lue par le serveur et par l'app.

## Ce qu'elle change
Les profils du bureau hors direction qui lisent tout le Planspiel (`planspiel:alles_lesen_1223` et le droit `planspiel.lesen`) voient les Kosten d'une Baustelle avec les Personalkosten, si au moins **trois personnes payées** portent la somme. Sinon : « Personalkosten: nicht einzeln gezeigt », sans montant.
La Geschäftsführung et l'Administrator : rien ne change. Hors du Planspiel : rien ne change.

## Ce qui ne sort jamais du serveur
Un nom, un taux, une heure, le nombre de personnes, une somme sous trois personnes, la somme d'un mois (l'année moins les mois montrés donnerait le mois caché), les seaux sans Baustelle (Büro, absences).

## Ordre
1. Migration `20261223540100` (après `20261223149100` ; le droit vient de `20261223160000`). 2. L'app. 3. La clé.
4. Une personne qui a le droit de déposer ouvre la Rentabilität de l'année, ou un mois est clos : la somme est alors déposée avec le nombre de personnes (`_koepfe`). **D'ici là, tout reste « nicht einzeln gezeigt ».**

## Limites
- La somme est une photo : elle a l'âge du dernier dépôt, comme chez la Geschäftsführung.
- Qui note la même somme avant et après l'arrivée d'une personne voit la différence. Le seuil de trois n'empêche pas cela.
- L'année seule est lue : si seuls des mois sont déposés, la somme manque (« nicht hinterlegt »).

**Retour / Rückweg** : `update public.app_config set value = value - 'planspiel:personalkosten_summe_1223' where key = 'read_from';` Complet : l'inverse de 540100. Bancs : `personalkosten-summe-pglite.test.js`, `a5-personalkosten-summe-1223.test.js`.
