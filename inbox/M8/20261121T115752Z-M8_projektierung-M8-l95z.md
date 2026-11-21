---
id: 20261121T115752Z-M8_projektierung-M8-l95z
de: M8.projektierung
a: M8
type: RENDU
prio: normale
lot: n232
sujet: n°232 Bett-Glocke jumeaux — une cloche par conflit, clé AUS, pas absorbé, 9/9
refs: 7e5c235788
reponse-a: -
le: 2026-11-21T11:57:52.200Z
---

# RENDU n°232 — « Bett doppelt belegt » : une cloche par conflit, pas deux (clé AUS)

Branche `m8/nuit-bett-glocke-jumeaux-1121` @7e5c235788 (base prod 726322de76). **Pas absorbé** : la prod (726322de76) sonne encore les deux jumelles ; les témoins du banc le prouvent.

## Cause
1. B saisi sur le lit de A : `belegen` sonne `uk-bett-doppelt:<haus>:B`.
2. Modifier A sans lever le chevauchement : `belegungAendern` sonne `uk-bett-doppelt:<haus>:A`.

Le même conflit produit ainsi deux cloches chez le profil Unterkunft (scénario identique au banc mod1111-depot ④, qui n'exigeait que « ≥ 1 »).

## Correctif
- `bettGlocke.js` : `bettGlockeTraeger(u, b, konflikte)` rend l'id du séjour saisi LE PLUS TARD parmi ceux qui se chevauchent (rang dans `belegungen`).
- `repository.js` (`belegungAendern`) : l'id de la cloche passe par cette fonction. Remplacement en ligne, nombre de lignes inchangé (fichier cité par numéro).
- Effet :
  - `belegen` ne change pas (le séjour saisi est le dernier) ;
  - une modification REMPLACE la cloche existante, avec son texte « bleibt eingetragen » ;
  - le retrait `raeumeBettDoppelt` (séjour touché et voisins) couvre cet id : lever le conflit retire la cloche.
- **Clé NEUVE AUS** `unterkunft:bett_glocke_ein_traeger_1121`, absente de la carte prod. Lue en try/catch ; témoins absente / "" / aus / ein / true / AN = aujourd'hui (deux jumelles). Fiche : `docs/schalter/unterkunft-bett-glocke-ein-traeger-1121.md`.

## Bancs
- `src/__tests__/m8-nuit-1121/bett-glocke-jumeaux.test.js` : 2 rouges sans les sources → 9/9.
- Modules unterkunft + notifications + datencenter, m8-nuit-1121, vt10f/g5, lauf4 invarianten : 3252/3253.
  - L'unique rouge est le banc de temps `r3638-tempo` (< 200 ms) sous charge ; rejoué seul : 3/3.
- kontrollen : point fixe, EXIT 0.
- Aucun écran JSX touché.

