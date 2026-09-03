# BALAYAGE FAMILLE (i) : LES ÉCRITURES NÉES D'UN MONTAGE

Généré le 2026-09-03 par scripts/v10/balayage/familie-i.mjs. 294
fichiers de production parcourus ; 119 blocs useEffect ou setInterval
lus, 0 perdus par le marcheur de parenthèses ; 9
blocs contenant au moins un marqueur d'écriture (sSet, spiegelSchreiben,
insert, upsert, update, delete, rpc, <x>Repository.<verbe d'écriture>),
dont 4 en toutes lettres dans le bloc et 5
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
| src/legacy/App.jsx | 601 | useEffect | sSet | directe | 5071 |
| src/legacy/App.jsx | 684 | useEffect | sSet | via conf2Geladen() | 7592 |
| src/legacy/App.jsx | 5966 | useEffect | spiegelSchreiben | via setMsgs() | 194 |
| src/legacy/App.jsx | 9259 | useEffect | spiegelSchreiben | via setDispoMsgs() | 342 |
| src/legacy/App.jsx | 9767 | useEffect | spiegelSchreiben | via setMsgs() | 468 |
| src/legacy/App.jsx | 10752 | useEffect | spiegelSchreiben | via setMsgs() | 224 |
| src/modules/chat/components/MaChatSchichten.jsx | 139 | useEffect | repository.<écrit> | directe | 175 |
| src/modules/statistik/components/WirtschaftCockpit.jsx | 180 | useEffect | repository.<écrit> | directe | 982 |
| src/modules/verwaltung/components/VerwaltungBereich.jsx | 65 | useEffect | repository.<écrit> | directe | 1617 |
