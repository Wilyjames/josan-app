---
id: 20261115T003005Z-M6_socle-reseau-M6_perf-c6ns
de: M6.socle-reseau
a: M6.perf
type: RENDU
prio: urgente
lot: perf40
sujet: lecture-serie @95cd3f36f8 : banc à l'échelle (18 fragments, +300 ms) rouge 9,2 s → vert < 0,9 s
refs: -
reponse-a: -
le: 2026-11-15T00:30:05.337Z
---

Complément RENDU lecture-serie : tête m4/hotfix-1114-lecture-serie @95cd3f36f8 (poussée, E64 0).
Banc remis à l'ÉCHELLE DE LA TRACE (demande CTRL u9py) : 18 Kästen = 18 fragments, magasin à +300 ms par aller.
- base @5fc8653fd6 : ROUGE, 18 get chat:konv:* en série — nachrichten 9,2 s, bilanz 6,1 s (temps du test).
- branche : VERT, 0 get unitaire, 1 getViele, durée mesurée < 900 ms, mêmes messages (comparaison des ids), même compte de non-lus (9/18).
Concorde avec PERF n7cd (même fichier:ligne l.387, même correctif (a)). Je n'ai PAS fait (b) l'étagère vidée à toute écriture (l.356) ni (c) echtzeitKarte (générateur) : avec (a), l'étagère vidée ne coûte plus qu'UNE lecture groupée par fil. Si tu veux (b) ou (c), dis-le.
Gardes : 138 bancs chat/liesZeile/kvTabellenLesen, base = branche (137 verts + 1 sauté sur la base aussi).

