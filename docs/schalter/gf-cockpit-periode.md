# Interrupteur `read_from["gf:cockpit_periode"] = "an"` (GF-06 · train 41, C1a)

14.11.2026, M2.a2-durch. Clé validée par M5 (…1cjp). Source : fix/luecken-statistik @e897795485 (K4 · Audit 27-5/27-6/27-10), réécrite sur le gel 39.
Aucune migration, aucune écriture neuve, aucun droit touché. Lecteur : `gfCockpitPeriodeAn()` (src/modules/koordination/gfPeriode.js, via `schalterAn` de src/data/backendFlag.js), valeur **"an"** ; absent ou toute autre valeur = AUS.
État : **AUS partout** (aucune entrée). Banc : `src/modules/koordination/__tests__/gf06-cockpit-periode.test.jsx`.
Lignes d'App.jsx : travail/M4/lignes/T41/GF-06.txt (6 lignes remplacées).

## AUS (défaut)
Le Zahlen-Cockpit chiffre l'année en cours (`firmenErgebnis({ … periode: "jahr" … })`, décision du 26.10), sans sélecteur, sans lecture d'archive ; la Wochen-Übersicht (vue Quartal) n'a pas de bouton « Quartalsbilanz » ; le « Gesamt » de la vue Monat n'a pas de libellé daté.

## EIN (`"an"`)
- Zahlen-Cockpit : sélecteur Monat / Quartal / Jahr et ‹ › (titres nommés : « 2. Quartal 2026 »…) ; l'argent et les Kacheln suivent la période choisie, par la même fonction que la Statistik ; l'indication dit la période. L'archive des semaines est demandée à l'ouverture (`archivAbrufen`).
- Wochen-Übersicht : bouton « 📊 Quartalsbilanz » pour qui a `rentab`, qui ouvre la Statistik sur le Quartal.
- Vue Monat, « Gesamt — alle geladenen Wochen » : la période réellement chargée (`quartalLabel`).
- Pas encore dans ce lot : « Keine Momentaufnahme: KW … » de la Wochenbilanz (lib/smart/bilanzWoche.js, smart/components/BilanzWoche.jsx), hors du couloir C1a.

## Contrôle avant allumage
GF-Cockpit chefin à 390 et 1280 : sélecteur de période (cibles 44 px, pas de défilement en travers), bascule Quartal, ‹ › ; Wochen-Übersicht avec et sans `rentab`.

## Allumer (A seul, staging d'abord)
```sql
update public.app_config set value = value || '{"gf:cockpit_periode": "an"}'::jsonb where key = 'read_from';
```

## Retour
```sql
update public.app_config set value = value - 'gf:cockpit_periode' where key = 'read_from';
```
