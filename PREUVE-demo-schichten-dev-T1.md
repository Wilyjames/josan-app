# PREUVE — demo-schichten-dev, T1 (C.rel-cets, 07.11.2026)

Tête relue : coord/demo-schichten-dev b6473047c3 (base prod 09734a96e, ancêtre vérifié).
patch-id --stable : 3ff2930e335e (3 fichiers : demoSchichtenDev.js, demoData.js, banc).

## Portes
- ESLint sur les 3 fichiers : 0. Build prod : EXIT 0. App.jsx 22520 lignes (non touché) ; roles.js et styles.js non touchés.
- 53 fichiers de test lisant demoData (grep import/appel) : 53/53, 470 tests verts. Le RENDU en annonce 55 et 496 : écart de grep, sans faute.
- Banc du lot : 5/5, aussi sous TZ=UTC.

## Mutants (6)
| mutant | résultat |
|---|---|
| M1 fenêtre vor = fenêtre nach | tué (4 rouges) |
| M2 marge nach −15 → +15 | VIVANT |
| M3 plancher nach 30 → 0 | VIVANT (aucune borne testée) |
| M4 heure UTC au lieu de Berlin | tué |
| M5 un bloc perdu dans demoData | tué |
| M6 compte démo absent | tué |

## Bornes (sondes/bornes.mjs, TZ=Europe/Berlin, état annoncé ↔ état réel de la plage u)
```
00:05 waehrend:22:00-06:00 ✗(vor) | nach:00:00-00:30 ✗(waehrend)
00:20 waehrend:22:15-06:15 ✗(vor) | nach:00:00-00:30 ✗(waehrend)
00:45 waehrend:22:45-06:45 ✗(vor)
01:10 waehrend:23:15-07:15 ✗(vor)
01:40 waehrend:23:45-07:45 ✗(vor)
02:10 les trois justes
21:50–22:40 les trois justes
23:10 vor:00:15-08:15 ✗(nach)
23:50 vor:00:45-08:45 ✗(nach)
```
Cause : `hhmm()` replie les minutes négatives ou ≥1440 sur le MÊME jour `idx` :
- waehrendStart < 0 donne une Nachtschicht qui commence ce soir, donc « à venir » ;
- vorStart ≥ 1440 donne une plage 00:xx déjà passée, donc « finie » ;
- le plancher `max(30, …)` met la fin de « finie » APRÈS l'heure courante.

Le banc teste 4 horloges, toutes entre 07:15 et 17:45 : aucune borne n'est couverte.

## Écran (sondes/probe.cjs, ?dev=ma&mid=dorian-hellmann, 21:43 Berlin)
- Lot et base 09734a96e, mêmes chiffres : Heute « Keine Schicht geplant », Plan « KW 45 · 0 Schichten ».
- Aux 6 largeurs (320 à 1440) : débordement horizontal 0, aucune ligne « Demo · » visible.
- Les Schichten de démo déjà présentes pour Dorian ne s'affichent pas non plus. L'écran MA ne lit donc pas demoData sous ?dev=ma.

## Chargement en prod
- demoData est dans le bundle prod (dist/assets/App-*.js contient « Kusel Bf (fertig) »).
- En dev, il est chargé par l'effet `demoOn||account.__devDemo` (App.jsx:1438-1441). Rien n'y est écrit côté serveur, et harnischKonto rend null hors DEV.
- En PROD, le bouton « Demo laden » de l'écran Login (App.jsx:3393 → useDemo 2974-2976) fait `persistAll(nd)` sur le Mandant courant. Ce chemin existait avant le lot.
