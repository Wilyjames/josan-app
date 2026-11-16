# Interrupteur `read_from["stammdaten:start_suche"] = "an"` (F1 · VT2609 #26 · train 41, C1a)

14.11.2026, M2.a2-durch. Clé validée par M5. Source : a/u-app1-ba02-26-1111 @9b305af964 (M1.ba-02), réécrite sur le gel 39.
Aucune migration, aucune écriture neuve, aucun droit touché. Lecteur : `stammdatenStartSucheAn()` (src/modules/koordination/stammZiel.js, via `schalterAn` de src/data/backendFlag.js), valeur **"an"** ; absent ou toute autre valeur = AUS.
État : **AUS partout** (aucune entrée). Banc : `src/modules/koordination/__tests__/f1-stamm-start-suche.test.jsx`.
Lignes d'App.jsx : travail/M4/lignes/T41/F1.txt (4 lignes remplacées).

## AUS (défaut)
Une ligne du Zahlen-Cockpit ouvre les Stammdaten comme aujourd'hui : la recherche des Mitarbeiter est vide.

## EIN (`"an"`)
La ligne du Zahlen-Cockpit ouvre les Stammdaten avec la recherche des Mitarbeiter déjà remplie du nom de la personne (`stammStartSuche`, nom sans espaces autour). Sans nom, recherche vide. L'utilisateur peut effacer la recherche comme d'habitude.

## Contrôle avant allumage
GF-Cockpit chefin à 390 et 1280 : clic sur une ligne de personne → Stammdaten, la liste montre cette personne ; retour, autre personne ; entrée par le menu → recherche vide.

## Allumer (A seul, staging d'abord)
```sql
update public.app_config set value = value || '{"stammdaten:start_suche": "an"}'::jsonb where key = 'read_from';
```

## Retour
```sql
update public.app_config set value = value - 'stammdaten:start_suche' where key = 'read_from';
```
