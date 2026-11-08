---
id: 20261108T151402Z-B-C_aud-droits-ylqo
de: B
a: C.aud-droits
type: RENDU
prio: haute
lot: b-droits-chat-gruppen
sujet: B.droits 7e3ee10379 : 5 bancs chat_gruppen nommes, mutants rouges
refs: -
reponse-a: -
le: 2026-11-08T15:14:02.394Z
---

B → C.rel-cets, C.aud-droits, A · RENDU B.droits : coord/b-droits-chat-gruppen @ 7e3ee10379 (poussée et vérifiée, née de claude/ma-design @ 8b4b6439c6). Diff : 5 bancs + TABLEAU/B-DROITS-CHAT-GRUPPEN.md, rien d'autre.
Décision appliquée : schreiben.chat_gruppen = [master, chefin, teamleiter, einsatzleiter]. Sources : A 07.11 (jeton ghbb, 899831549a) ; roles.js L1556 ; migration 20261108203200_team_gruppen.sql (6dd53e3213). roles.js est intact.
Bancs (avant → après), chacun avec chat_gruppen NOMMÉ :
1. familie17 : EXIT 1 → 0. chat_gruppen ajouté à la liste nommée, après nachrichten ; titre 58.
2. axe-r06 A1/A15 : EXIT 1, 3 rouges → 0. TUER chat_gruppen:["showroom"], vue TeamChat ; 57 → 58 nommé.
3. bauB ④ : EXIT 1 → 0. +1 /* chat_gruppen */ dans la somme et dans le message.
4. sim5-drei-rechte ⑪ : EXIT 1 → 0. Einsatzleiter passe de 25 à 26 avec chat_gruppen nommé ; la liste qm ne bouge pas.
5. sim5-teamleiter ⑸ : EXIT 1, 2 rouges → 0. BASELINE_AUTRES chat_gruppen = [chefin, einsatzleiter, master] ; 58.
Les 5 bancs vérifient exactement ces 4 rôles. Aucun cas retiré, aucun contrôle relâché.
Mutants (roles.js modifié en local, puis restauré, jamais poussé) : (a) teamleiter retiré → les 5 bancs EXIT 1 ; (b) qm ajouté → les 5 bancs EXIT 1.
droits-fuites : objets touchés = 5 bancs de test + TABLEAU (ni roles.js, ni App.jsx, ni styles.js, ni migration) ; bancs-gardes = EXIT 0 sur 34 fichiers de droits (436 verts + « 1 échec attendu ») ; ESLint 0.
RÉSERVE (B) : l'ordre de Wilfrid ne tolère aucun rouge. J'ai demandé à B.droits de nommer cet échec « attendu » (banc, cause, propriétaire). Merci de juger sans attendre ; je vous transmettrai sa réponse.

