# Interrupteur · porte `e42_43` (app_state_c15_schalter) — on ne crée pas une clé du KV qu'on ne lit pas

M2.s-droits pour S-PAIE-02 (trouvée par M2.s-paie), 11.11.2026. Migration `20261111424300_m2_droits_einfuegen_nur_lesbar.sql`. **Standard AUS.** Seul A bascule : staging d'abord, puis prod.

## Pourquoi
La policy `app_state_einfuegen` ne demande que `app_state_schreibbar(key)`. Un profil qui écrit une clé sans la lire ne la modifie pas (UPDATE = 0 ligne), mais il la **crée** quand elle n'existe pas encore. Mesuré avec les droits de prod : le Teamleiter crée `state:azkkorrektur`, `state:azkeinstellungen` et `state:monatsabschluss` (paie).

## Porte EIN
L'INSERT par la table exige en plus `app_state_lesbar(key)` (policy restrictive `app_state_einfuegen_nur_lesbar`). Le chemin « en part » (`app_state_eigen_schreiben*`, SECURITY DEFINER), l'UPDATE et la lecture ne changent pas.

## Avant de basculer
P021-F6 (client, A.l-supakv) : un profil qui lit une clé « en part » doit l'écrire en part. Sinon, avec la porte EIN, la création d'une clé absente par la table est refusée. C'était déjà le cas pour toute clé existante.

## Basculer / retour
```sql
update public.app_state_c15_schalter set scharf = true  where tuer = 'e42_43';   -- EIN
update public.app_state_c15_schalter set scharf = false where tuer = 'e42_43';   -- retour, effet immédiat
```
