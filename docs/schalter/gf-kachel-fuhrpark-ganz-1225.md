# Interrupteur `read_from["gf:kachel_fuhrpark_ganz_1225"] = "an"` (FONCTIONS-2)

25.12.2026. La tuile « Fuhrpark » (Zahlen-Cockpit et carte « Steuerung ») montre tout l'argent des véhicules.
Aucune migration, aucune écriture. Lecteur : `schalterAn` ; absent ou toute autre valeur = AUS.
État : **AUS partout**.
Banc : `src/modules/koordination/__tests__/kachel-fuhrpark-ganz-1225.test.jsx`.

## AUS (défaut)
Comme avant : seulement les coûts posés sur un chantier. Le reste est dans « Verwaltung ». Le montant de la carte « Steuerung » n'a pas de nom.

## AN (`"an"`)
- « Fuhrpark » : Kfz-Kosten, assurances et dégâts de l'année, posés sur un chantier ou non.
- « Verwaltung » : diminuée d'autant. Gewinn, Marge et coûts de l'entreprise ne changent pas.
- Carte « Steuerung » : une ligne sous le montant dit ce qu'il compte.

## Allumer
```sql
update public.app_config set value = value || '{"gf:kachel_fuhrpark_ganz_1225": "an"}'::jsonb where key = 'read_from';
```

## Retour
```sql
update public.app_config set value = value - 'gf:kachel_fuhrpark_ganz_1225' where key = 'read_from';
```
