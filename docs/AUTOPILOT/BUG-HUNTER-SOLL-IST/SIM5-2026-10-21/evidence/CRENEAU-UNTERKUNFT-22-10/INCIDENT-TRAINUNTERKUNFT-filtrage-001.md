# INCIDENT-TRAINUNTERKUNFT-filtrage-001

**Ligne** : Unterkunft (Sonnet 5) · **Quand** : 22.10, pendant le créneau de relais (staging Small, build `index-Bm9QYjqY.js`).

## Ce qui s'est passé

Le script `scripts/sim5/chap12-creneau-unterkunft-passe-unique.mjs` lit le panneau de
cloches (`[data-anker="schale-glocke-panel"]`) et ne garde que les lignes dont le texte
correspond aux types connus du module Unterkunft, via le motif
`/Unterkunft-Bedarf|Unterkunft prüfen|Leerstand/i`.

Ce filtre sélectionne par **type** de notification, pas par contenu. Or le type
`unterkunft_pruefung_kandidat` ("Unterkunft prüfen") inclut volontairement
`k.mitarbeiterName` dans son texte (code vérifié dans `src/modules/unterkunft/glocken.js`).
Le staging étant partagé avec d'autres campagnes (ici VT2609 / LAUF 3), le panneau
contenait des avis "Unterkunft prüfen" nommant des personnes réelles hors des 5 salariés
du jeu SIM5 : **Tobias Reim, Kamil Nowak, Jonas Weber, Sarah Collins, Lukas Brandt**
(et une mention "U310 Person B").

Ces textes bruts ont été écrits sur disque dans
`PASSE-2026-10-22T20-31-05-147Z.json` (champ `a15_cloche_bedarf.avis_unterkunft_textes`).

## Portée confirmée

- **Aucune capture n'a quitté la machine** : `git status --porcelain` confirmait le
  fichier encore non suivi (untracked) au moment de la découverte ; rien n'a été commité
  ni poussé sous cette forme.
- Les 4 captures d'écran du même passage (`01-plan-kw45.png`, `02-glocke-panel.png`,
  `03-fall-angebot-geprueft.png`, `03-kandidat-neu.png`) ont été revues une à une à l'œil :
  aucune ne montre de nom de personne (le panneau capturé en image ne montre que des
  compteurs agrégés, ex. « 8× Bett doppelt belegt »). Seul le dump texte JSON était en cause.
- `01-plan-kw45.png` avait déjà été poussé dans un commit intermédiaire
  (`3964f552c`, connexion encore ouverte) : revérifié sain, ne contient que des noms de
  Baustelle du jeu SIM5 (Musterstadt A/B/C).

## Correction appliquée

1. Le fichier JSON a été assaini avant tout commit : `avis_unterkunft_textes` mis à
   `null`, remplacé par `comptes_par_type_dans_le_panneau` (un comptage structurel par
   type de notification connu, sans aucun texte nominatif) et par
   `lignes_surete_bedarf_offen_seulement` (uniquement les lignes du type
   `unterkunft_bedarf_offen`, qui par construction ne citent que Baustelle + chiffres,
   jamais une personne).
2. Le script source est corrigé dans ce même commit pour ne plus jamais capturer de
   texte verbatim d'un avis "Unterkunft prüfen" : seul le compte par type et les lignes
   "Unterkunft-Bedarf offen" (sûres par construction) sont désormais retenus.

## Constat utile malgré l'incident (A15)

Le panneau contenait bien des avis `unterkunft_bedarf_offen` pour d'autres Baustellen
partageant ce staging (ex. « VT2609-B05 Darmstadt : 1 Personen mit Bedarf, 0 Plätze
vorgesehen — 1 ohne Unterkunft »). Cela confirme que le mécanisme de cloche
"Unterkunft-Bedarf" (`UnterkunftWaechter` / `bedarfGlocken`) **existe déjà dans le code et
se déclenche réellement à l'écran** pour le rôle `p-rolle-unterkunft` — ce n'est pas une
fonctionnalité absente. Voir la mise à jour de `ist/kapitel-12.json` pour le détail
(A15 / ABW-PLAN-UNTERKUNFT-01).
