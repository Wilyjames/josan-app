# PLAN M2.smart-f2 — Q6 : la direction donne l'adresse de chantier à UNE personne (pour le 36)

12.11.2026. Décision du propriétaire, Q6 = C : « Kraftstoff n'écrit pas l'adresse d'un chantier, sauf si la direction l'accorde à une personne. » Ce plan ne contient pas de code. Rien ne change avant que M2 donne le GO.

## Où on en est

- **Le défaut est déjà en prod.**
  - Le profil Kraftstoff ne porte pas `baustellen.adresse_bearbeiten` (20261031146100 donne ce droit à 6 profils, et Kraftstoff n'en fait pas partie).
  - Le serveur juge seulement par ce droit depuis que `stammdaten.adresse_nur_recht` est EIN (20261111428800, 14:32Z).
- **Ce qui manque : un droit pour UN compte.**
  - Aujourd'hui, tous les droits vont à un profil : `role_permissions`, `authorize()` et `hat_recht()` côté serveur, `hatRecht()` dans `src/lib/rechte.js`.
  - Donner le droit au profil Kraftstoff le donnerait à tous les comptes Kraftstoff.

## Ce qu'on construit (tout derrière un interrupteur, AUS = rien ne change)

1. **Migration (numéro donné par A.mig).**
   - Une table `rechte_je_konto(konto uuid, recht text, gegeben_von uuid, gegeben_am, bis date null)`.
   - Elle est limitée à une **liste fermée** de droits accordables, au départ `baustellen.adresse_bearbeiten` seulement.
   - RLS : lecture par le compte lui-même et par les détenteurs de `config.write`. Écriture par une fonction `rechte_je_konto_geben/_nehmen`, réservée à `config.write` (administrator, geschaeftsfuehrung).
   - Jamais de DELETE direct : retirer, c'est poser `bis` ; la ligne reste comme trace. Pas de DROP.
2. **Le serveur juge.**
   - `authorize(p)` est greffé, et non réécrit : sous l'interrupteur `read_from["rechte.je_konto"] = "ein"`, il répond vrai aussi quand une ligne active existe pour `auth.uid()` et `p`.
   - Comme la Feldgruppe `baustellen_adresse` passe déjà par `authorize()`, la 428800 n'est pas touchée.
   - AUS : `authorize` reste mot pour mot celui d'aujourd'hui.
3. **L'écran** (`src/lib/rechte.js`, chez chef-lib-a).
   - `hatRecht` lit aussi les droits du compte connecté, sous le même interrupteur. Le champ adresse de l'écran Kraftstoff s'ouvre alors pour cette personne seulement.
4. **Le geste de la direction.**
   - Dans l'écran des droits (`src/modules/rechte/RechteMatrix.jsx`), une ligne par personne : « Baustellen-Adressen bearbeiten — nur für diese Person », avec une date de fin facultative.
   - Le geste est journalisé (`recht_geaendert` existe déjà) et la personne est prévenue.
   - Dans `src/modules/rechte/` ; si l'écran a besoin de la liste des comptes depuis App.jsx, ce sera un PATCH chez A.chef-uniques.

## Bancs (PGlite, monde t2k, sous le piège, M_ROT=1 sans la migration)

- AUS : `authorize` est identique à aujourd'hui pour les 16 profils, et un compte avec une ligne n'écrit toujours pas.
- EIN :
  - le compte Kraftstoff avec une ligne écrit l'adresse (PATCH 200) ;
  - son collègue Kraftstoff sans ligne est refusé ;
  - après `bis`, il est refusé de nouveau ;
  - aucun compte sans `config.write` ne peut donner le droit ;
  - un droit hors de la liste fermée est refusé.
- Écran : le champ est ouvert pour la personne et grisé pour son collègue.

## Ordre et porteurs

1. Numéro de migration : A.mig.
2. Migration et bancs serveur : M2.smart-f2.
3. `src/lib/rechte.js` : chef-lib-a.
4. Écran des droits : M2.smart-f2 (et PATCH App.jsx chez A.chef-uniques si besoin).
5. Fiche `docs/schalter/rechte-je-konto.md` (Zählung, Umlegen, Zurück en une ligne).
6. Train 36, AUS. A pose EIN après la vérification du propriétaire.

**Retour en une ligne :** retirer `rechte.je_konto` de `read_from`. Les lignes restent, sans effet.
