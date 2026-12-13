# Rapport rouge-t5-1213 (tranche 5 sur 8)

Branche : `z1/rouge-t5-1213`, partie de `z1/zwilling-fusion-1213` (43fec33572).
Liste : `/tmp/sh_05`, soit 1126 fichiers de tests tirés de 60650ad04d. Ils existent tous sur la branche.
Méthode : paquets de 50 fichiers avec `npx vitest run … --exclude '**/*-browser.test.*' --exclude '**/browser/**'`, en TZ=UTC puis en TZ=Europe/Berlin.

## Rouges trouvés

Premier passage UTC : 1 rouge sur 10 464 tests.

- `src/modules/dispoteam/__tests__/audit2-f2-kein-nacktes-lazy.test.jsx`, test « ③ aucun `lazy(` nu dans src/ ».
  - Cause réelle : `src/modules/zwillingRegler/raccord7/ZwillingAccueil.jsx` (raccordement 7) chargeait « Mein Zwilling » avec un `React.lazy` nu, sans passer par `faul()`.
  - Conséquence : si le morceau ne se télécharge pas (hors ligne, ou juste après un déploiement), l'erreur remonte jusqu'à la barrière de la racine et toute l'application est remplacée par le message d'erreur.
  - Le test est juste. C'est le code qui était fautif.

## Corrections

- `src/modules/zwillingRegler/raccord7/ZwillingAccueil.jsx:16` et `:28` : import de `faul` ; `MeinZwillingFaul = faul(() => import(…))` remplace `lazy(…)`.
  - L'écran garde son gabarit d'attente « Wird geladen … ».
  - Un échec de chargement reste maintenant dans la barrière de cette pièce, avec un rechargement unique du morceau.
  - Commit `775b47c4bb`.
- Bancs repassés dans les deux fuseaux, tous verts : le banc fautif et les deux bancs qui citent ce fichier (`raccord7-1213.test.jsx`, `entete-alle-1058-c.test.jsx`).
- Aucun fichier de paie, aucune clé interdite, ni App.jsx, ni le catalogue, ni aucune migration n'a été touché.

## Ce qui reste rouge

Rien. Aucun rouge dû à un délai dépassé n'a été observé.

## Compteurs finaux (toute la liste, après correction)

| Fuseau | Fichiers | Tests | Verts | Rouges | Sautés |
|---|---|---|---|---|---|
| UTC | 1126 | 10464 | 10464 | 0 | 0 |
| Europe/Berlin | 1126 | 10464 | 10464 | 0 | 0 |
