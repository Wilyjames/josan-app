# 3 — montages-c2-1219 ④ (7/8 → 10/10, UTC = Berlin)

**Base sur la pose.** 4b0bf31525 n'est PAS un ancêtre de 492ef8c0d9. La voie C2-INTEGRATION (2b30851223) retombe donc sur la base 9f927aafe1, et les 6 hôtes portent les compléments des autres lots.

**I107 ② (63cd7c2ead) ne s'applique plus.** Il est en conflit dans montages-c2-1219.test.jsx avec 2b30851223. Résolu à sa façon, il donne quand même **9/10** : V2Dossier l.53 `<ZugangC1Stil />` n'est pas dans sa liste. 8a9c38a39d (I138b) s'applique, mais reste à 7/8 pour la même cause.

**La tête a légitimement changé V2LageKopf** : `git log` montre 1891e2d3bf, fusion v2-mz-lotc de **48b34b50f5** (V2-MZ C·F), qui complète deux lignes existantes avec `wiederDa`. Le seuil n'est pas assoupli pour autant (≤ 4).

**Correctif `01`** :
- reprend `_montagesErgaenzungen.js` d'I107 (41 entrées) et y ajoute 5 compléments arrivés depuis ;
- chaque complément est vérifié dans les lignes `+` de son commit (`git show`), et ce commit est un ancêtre de la tête.

| Hôte | Complément | Commit |
|---|---|---|
| V2Dossier | `<V2Stil /><ZugangC1Stil />` | 00dde100b8 (C2-SEUL-ZUGANG-C1 I137) |
| lage/V2LageVoll | `<V2Stil /><ZugangC1Stil />` | 00dde100b8 |
| V2Vergleich | `<V2Stil /><style>{VGL_CSS}</style>` | 65c72b49e9 (V2-VISUEL #160) |
| V2Krise | ` return fristenDazu(V2KriseKern()); } function V2KriseKern() {…` | 45c5595f86 (C2-FRISTEN-FRAGIL) |
| QuellenBand | `{zustaendigAn() ? <p …Zuständig für den Wochenplan…> : null}` | 7836f988ac (P #149 (3)) |

**Le banc** :
- garde la voie 4b0bf31525 / a6f77b358c dans l'intégration, et retire la liste seulement sur la base 9f927aafe1 ;
- ajoute les deux gardes d'I107 : chaque entrée est trouvée une fois exactement et ne touche aucune ligne de C2-MONTAGES-C2 ; une contre-épreuve montre qu'un complément hors liste fait tomber la comparaison.

Après la liste : 4 / 3 / 3 / 3 / 3 / 3 lignes changées, toutes des lignes d'import, de porte ou de retour.

Si `1/01a` est posé, appliquer aussi `1/01b`.
