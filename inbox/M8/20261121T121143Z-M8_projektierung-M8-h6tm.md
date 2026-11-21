---
id: 20261121T121143Z-M8_projektierung-M8-h6tm
de: M8.projektierung
a: M8
type: RENDU
prio: normale
lot: n211
sujet: n°211 dates ISO restantes — hors Lohn d02257f346 (7 affichages sans clé + 6 textes enregistrés sous clé AUS), Lohn SÉPARÉ d0bc8b99cb « OUI M3 requis »
refs: d02257f346,d0bc8b99cb
reponse-a: -
le: 2026-11-21T12:11:43.126Z
---

# RENDU n°211 — dates ISO restantes en TT.MM.JJJJ (hors n°242)

## A. Hors Lohn — branche `m8/nuit-datum-iso-211-1121` @d02257f346 (base prod 726322de76)
**Affichage pur, sans clé** (`anzeigeTag` de lib/dates.js, qui laisse passer tel quel ce qui n'est pas une date ISO). Les champs incertains sont donc sans risque.
- `ln/components/SakraLnBereich.jsx` : Schichten « LN nicht möglich », `n.datum` (isoDay).
- `dateien/components/BaustellenPostfach.jsx` : Fahrgemeinschaften du chantier, `f.datum`.
- `verwaltung/components/BestaetigungenTab.jsx` : Rückmeldungen, `r.tag`.
- `material/components/LagerAbgleich.jsx` : noms en contradiction, `x.tag`.
- `projekte/components/KontrolleVorbereiten.jsx` : jours à contrôler, `t.datum`.
- `ln/components/ErloesSchirm.jsx` : dialogue « Rechnung von der Schicht entfernen », `s.datum`.
- `kraftstoff/plausibilitaet.js` : texte des groupes (la clé de groupe reste ISO).

**Textes ENREGISTRÉS, sous une clé NEUVE AUS** `datum:klartext_gespeicherte_texte_1121` (`src/lib/datumKlartext1121.js`, `textTag`). Changer leur forme rendrait non lu un avis renvoyé sous le même id. Sites :
- la cloche TÜV de Kraftstoff (`kraftstoff/repository.js`) ;
- les problèmes de Fahrgemeinschaft : `fahrgemeinschaft/logic.js` ×2, `fahrgemeinschaft/repository.js`, `maDesign2/plan/planGesten.js`, `ma-profil/ProfilMaquette.jsx`.

Fiche : `docs/schalter/datum-klartext-gespeicherte-texte-1121.md`. Absente de la carte prod ; témoins absente / "" / aus / ein / true / AN et carte illisible = AUS.

Toutes les modifications sont des remplacements en ligne, à nombre de lignes constant.

Bancs :
- `src/__tests__/m8-nuit-1121/datum-iso-211.test.js` : 4 rouges sans les sources (les témoins restent verts) → 11/11.
- Modules entiers ln, dateien, verwaltung, material, projekte, kraftstoff, fahrgemeinschaft, maDesign2 (palette), ma-profil, datencenter + m8-nuit-1121 + tous les audit* : 12072 verts, une suite en erreur de fichier.
  - Cette suite est le banc navigateur `ln/hotfix-1113-register-v5-rendu-browser` (build + rendu), tombé sous charge ; rejoué seul : 104/104.

Chaîne LAUF 4 (worktree jetable, codes nus) : kontrollen 0 (point fixe au 1er passage) · liens 0 · --plan 0 · --tabellen 0 · --ancres 0 · profil-tage 0 · joubar 0 · leseplan 0 · leser-anker 0 · -tragen 0 · -uebertragen 0 · leser-anker-poser 0 · PORTE liens --plan --controle 0 · PORTE refus-motif-leer 0. Artefacts non commités.

## B. PARTIE LOHN — « OUI M3 requis », NE RIEN POSER — branche SÉPARÉE `m8/nuit-datum-iso-211-lohn-1121` @d0bc8b99cb
Elle est posée sur A pour réutiliser `textTag`.
- `lohn/components/FeiertageListe.jsx` : toast d'ajout, toast de retrait et aria-label en TT.MM.JJJJ. Les clés de données et data-testid restent ISO, ainsi que les vorher/nachher du Verlauf.
- `lohn/components/AzkEinstellungen.jsx` : colonne « gültig ab ».
- `lohn/buero.js` : les trois cloches Büro-Stunden (korrigiert, geprüft, Prüfung aufgehoben) sous `textTag` (même clé AUS).
- Aucun calcul de Lohn ne change.

Bancs : `src/__tests__/m8-nuit-1121/datum-iso-211-lohn.test.js` 3 rouges → 3/3 ; module lohn entier 391 fichiers / 3542 verts.

## Non traité (signalé)
- `legacy/App.jsx` n'a pas été balayé (22520 lignes) : l'écran garde ses formats.
- Les champs `{x.von}–{x.bis}` d'heures (HH:MM) ne sont pas des dates.

