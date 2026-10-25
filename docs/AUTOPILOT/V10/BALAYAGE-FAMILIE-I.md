# BALAYAGE FAMILLE (i) : LES ÉCRITURES NÉES D'UN MONTAGE

Généré le 2026-09-04 par scripts/v10/balayage/familie-i.mjs. 302
fichiers de production parcourus ; 124 blocs useEffect ou setInterval
lus, 0 perdus par le marcheur de parenthèses ; 8
blocs contenant au moins un marqueur d'écriture (sSet, spiegelSchreiben,
insert, upsert, update, delete, rpc, <x>Repository.<verbe d'écriture>),
dont 3 en toutes lettres dans le bloc et 5
au bout d'un appel (colonne « voie »).

AVERTISSEMENT : des CANDIDATS, pas des condamnés. Une écriture de montage
peut être légitime et voulue (réparation au chargement, version du
Service Worker, session). Pour chaque ligne, la question d'instruction
est : quel FAIT du monde justifie cette écriture, et « le composant
s'est monté » est-il ce fait ? Les précédents payés : n°302 (naviguer
écrivait « il a lu ») et n°307 (deux sessions se ré-écrivaient sans fin).

CE QUE CE RAPPORT NE VOIT PAS, dit sans détour : deux niveaux
d'indirection (`useEffect(a)` → `a()` → `b()` qui écrit) ; une fonction
qui écrit et vient d'un AUTRE fichier ; une écriture derrière un nom
calculé. Les bancs agenten-<territoire>-*.test.js et les tests en général
sont écartés du balayage : ils prouvent un défaut par `it.fails(...)` et
écrivent exprès ce qui est ici dénoncé. `0 perdus` est le
témoin de santé du parseur : s'il quitte zéro, l'instrument est devenu
aveugle quelque part et ce chiffre le dit.

| fichier | ligne | déclencheur | écritures vues | voie | taille du bloc |
|---|---|---|---|---|---|
| src/legacy/App.jsx | 705 | useEffect | sSet | directe | 6057 |
| src/legacy/App.jsx | 806 | useEffect | sSet | via conf2Geladen() | 8333 |
| src/legacy/App.jsx | 6709 | useEffect | spiegelSchreiben | via setMsgs() | 191 |
| src/legacy/App.jsx | 10076 | useEffect | spiegelSchreiben | via setDispoMsgs() | 338 |
| src/legacy/App.jsx | 10620 | useEffect | spiegelSchreiben | via setMsgs() | 462 |
| src/legacy/App.jsx | 11661 | useEffect | spiegelSchreiben | via setMsgs() | 221 |
| src/modules/chat/components/MaChatSchichten.jsx | 189 | useEffect | repository.<écrit> | directe | 175 |
| src/modules/statistik/components/WirtschaftCockpit.jsx | 223 | useEffect | repository.<écrit> | directe | 982 |
