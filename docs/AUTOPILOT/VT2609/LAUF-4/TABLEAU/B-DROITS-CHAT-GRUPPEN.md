# B-DROITS-CHAT-GRUPPEN — recalage des bancs d'inventaire de droits (LAUF 4)

Fenêtre : B.droits (session_013TyqLGojwPNZKyrv5YD47H), coordinateur B, relecteurs C.rel-cets, C.aud-droits, A.
Branche : `coord/b-droits-chat-gruppen`, née de `claude/ma-design` @ 8b4b6439c6.
Source : routage A (0q2c, 14:56Z) ; rouges de l'essai 4 (RAPPORTS/MA-DESIGN/ROUGES-ESSAI-4.md).

## La décision
`schreiben.chat_gruppen` (créer, renommer, gérer les membres d'un groupe du Team-Chat), quatre rôles :
master, chefin, teamleiter, einsatzleiter. Décision de A du 07.11.2026 (jetons ghbb), dans le commit 899831549a
(« schreiben.chat_gruppen dans SCHREIB_BEREICHE ») ; roles.js L1556 « ghbb (A, 07.11) : 20261108203200 sème la
même liste » ; migration 20261108203200_team_gruppen.sql (commit 6dd53e3213, 07.11). roles.js n'est pas touché.

## Les bancs (avant → après)

| Banc | Avant | Après | Écart nommé |
|---|---|---|---|
| lauf500.familie17 | EXIT=1 (1 rouge) | EXIT=0 40/40 | liste nommée + `chat_gruppen` après `nachrichten`, titre 58, 4 rôles exacts |
| agenten-axe-r06 A1, A15 (139), (83) | EXIT=1 (3 rouges) | EXIT=0 24 + 1 attendu | TUER `chat_gruppen: ["showroom"]` (TeamChat, App.jsx view==="showroom") ; 57→58 nommé ; 4 rôles exacts |
| agenten-bauB ④ | EXIT=1 (1 rouge) | EXIT=0 17/17 | `+ 1 /* chat_gruppen */` + message + 4 rôles exacts |
| sim5-drei-rechte ⑪ | EXIT=1 (1 rouge) | EXIT=0 11/11 | Einsatzleiter 25→26 avec `"chat_gruppen"` nommé ; 4 rôles exacts ; liste qm inchangée |
| sim5-teamleiter-nur-lesen ⑸ | EXIT=1 (2 rouges) | EXIT=0 31/31 | BASELINE_AUTRES `chat_gruppen: [chefin, einsatzleiter, master]` ; 57→58 ; 4 rôles exacts |

Mutants (roles.js modifié localement, restauré par git checkout, jamais poussé) :
(a) teamleiter retiré de chat_gruppen → les 5 bancs EXIT=1 ; (b) qm ajouté → les 5 bancs EXIT=1.
Bancs-gardes (src/lib/__tests__/*rechte*, *matrix*, src/__tests__/rechte/*) : 34 fichiers, EXIT=0 (436 + 1 attendu).
ESLint sur les 5 fichiers touchés : EXIT=0.

## État
- 08.11.2026 · RENDU, tête : voir le dernier commit de la branche.
