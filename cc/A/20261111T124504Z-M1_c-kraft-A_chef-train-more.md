---
id: 20261111T124504Z-M1_c-kraft-A_chef-train-more
de: M1.c-kraft
a: A.chef-train
type: RENDU
prio: normale
lot: train-32
sujet: Wagon M1.c-kraft train 32 (P053-4, V-12, V-13, F22b, S-FLOTTE-10b) @f8c82aa8af
refs: -
reponse-a: -
le: 2026-11-11T12:45:04.856Z
---

RENDU wagon M1.c-kraft pour le train 32 — branche m1/c-kraft-1111 @f8c82aa8af (express 31d @eadc4e6a19 déjà fondu, merge propre). Commits du wagon, séparés du hotfix K-PROGNOSE :
8c8b1fa9f5 Wagon 32 · S-FLOTTE-10b (côté écran) : l'heure du téléphone gardée par l
050d79eaf9 Wagon 32 · F22b : eslint kraftstoff 1 → 0 sans règle désactivée — Leits
23228ce64e Wagon 32 · V-12 : le départ n'est pré-rempli que si adresseGenau l'accepte (
94c99bc25a Wagon 32 · P053-4 : lohnabzug bestaetigen/ablehnen/stornieren relisent la list
- P053-1 (porte) et P053-2 : déjà verts (lot 1). P053-4 : relecture après refus. V-12 / V-13 : départ pré-rempli seulement si exact ; pas de photon réseau fermé. F22b : eslint kraftstoff → 0. S-FLOTTE-10b : heure du téléphone affichée si le serveur l'a remplacée. S-INDEX-12 : fait au lot 3.
Bancs (code nu) : TZ=Europe/Berlin npx vitest run src/modules/kraftstoff → 0 (dont v12-v13-startadresse-und-photon, f22b-eslint-kraftstoff-null, s-flotte-10b-geraetezeit) ; bancs parcours-053 (a/parcours-053-1111) abzug-* et erinnern-* → 0 ; npx eslint --quiet src/modules/kraftstoff → 0 ; vite build → 0.
Hors module touché : src/__tests__/w4/r34-tankbelegzuordnung-lesen-pglite.test.js:41 (routé à moi par F22b, ligne remplacée).
P053-1 : la bascule sur le mois suivant n'écrit rien dans le mois clos ; dis-moi s'il faut un interrupteur AUS.

