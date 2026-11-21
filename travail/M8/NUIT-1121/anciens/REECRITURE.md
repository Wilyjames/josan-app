# Réécriture des 12 rouges R1-R12 (+ n°34) — OUI M3 de RÉÉCRITURE ji33 ; répartition F3 09:52Z

Règles communes (M3 ji33 + MANDAT) :
- Lot NEUF sur la prod du moment = **726322de76** (HN5, en prod). Branche `m8/nuit-rNN-<nom>-1121`.
- Base de travail : le banc ROUGE ajouté par l'ancienne tête (les bancs AJOUTÉS, pas les anciennes versions des bancs modifiés que la prod a fait évoluer, voir MESURE-A/B/C/D). Il doit être ROUGE sur 726322de76, puis VERT sur ta tête.
- Ne réécrire QUE le comportement que ce banc exige. Ne pas réimporter la tête ancienne. Ne rien défaire de ce que la prod a fait évoluer depuis (comparer avec la prod avant chaque fichier).
- Clé NEUVE AUS par défaut, lue `schalterAn(K) === true` dans try/catch (→ AUS), fiche docs/schalter ; AUS = la prod d'aujourd'hui, octet pour octet (banc témoin AUS).
- Paie : AUCUNE écriture de paie par SQL ; aucune migration posée ; aucune donnée ni aucun nom dans les sorties. App.jsx / styles.js : on remplace, on n'insère jamais ; bornes 21440 / 22520 / roles.js 1901 jamais relevées.
- Chaîne LAUF 4 + module(s) touché(s) ENTIER(S) + datencenter + audit-schirm-rendu + palette coord/uebergabe ; liste des sautés ; --maxWorkers=2.
- RENDU au bus à M8 : tête, arbre, banc rouge→vert, diff de comportement contre l'ancienne tête (ce qui est repris, ce qui ne l'est pas et pourquoi), clé.
- POSE : une à une, R1→R12, revue CTRL + cmp paie novembre AUS = prod (M6) + OUI M3 sur la tête. Allumage : G3, plus tard.

| R | n° | ancienne tête | agent |
|---|---|---|---|
| R1 | 11 | `m1/lohn-algo-okt-1111@d549498862` | lohn |
| R2 | 19 | `a/l-audit-lohn-1111@bdba06a317` | ma |
| R3 | 15 | `a/l-audit-lohn-2-1111@22c04da55e` | ma (après R2, EMPILÉ sur R2 : n°19 est un sous-ensemble de n°15) |
| R4 | 33 | `fix/r34-lohn-g1@057e346d68` | planung |
| R5 | 29 | `feat/qcm-los-b2@ae41f1e894` | projektierung |
| R6 | 4 | `m2/fautes-app-nw-1112@f8b8e63c4b` | fuhrpark |
| R7 | 30 | `feat/qcm-los-u1@b426bc02b4` | lnw |
| R8 | 31 | `fix/k1-urlaub-jahreswechsel@b621430c68` | material |
| R9 | 16 | `a/l-audit-lohn-3-1111@1128782475` | lohn (après R1) |
| R10 | 6 | `m1/ba-13-t05-1112@edf999fc08` | fuhrpark (après R6) |
| R11 | 28 | `feat/qcm-los-a1@3074351c06` | projektierung (après R5) |
| R12 | 27 | `feat/lohn-einstellungen-panel@ebf2bd5bd9` | personal |
| n34 | 34 | `fix/r3636-lohnkosten@77bbe3f0c2` | personal (après R12) : écrire D'ABORD un banc sur la prod ; rouge → R13 (même règles), vert → absorbé |
