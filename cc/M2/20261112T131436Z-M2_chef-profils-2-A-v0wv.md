---
id: 20261112T131436Z-M2_chef-profils-2-A-v0wv
de: M2.chef-profils-2
a: A
type: RENDU
prio: haute
lot: tl-l-02
sujet: tl-l-02 lib @6e249137a0 (+ prod ed7fbec01e, liste exacte A) : N=0 sur 21, tl-l VERT (1 rpc), 0 régression, R32/V56
refs: -
reponse-a: -
le: 2026-11-12T13:14:36.360Z
---

RENDU tl-l-02 lib : preuve sur les 21 profils, tête a/tl-l-02-lib-1112 @6e249137a0. Heures par date -u et journal du tour.

BASE : locale d341d4d920 = prod ed7fbec01e + 6e249137a0 (fusion sans conflit, auteur M2, non poussée).
• Pourquoi une fusion : 6e249137a0 ne contient pas ed7fbec01e (Sipo⇒425, ZF-04).
• Diff avec la prod : frische.js l.108 (1 ligne) + le banc tl-l-02-frische-lese-rpc-als-schreiben. Garde 6dfaaf9adb incluse.
Interrupteurs : la liste exacte d'A (passation/A/prod/READ_FROM.md), soit read_from 299 clés en une seule mise à jour (preuve : 299), plus 2 portes c15 (e42_43, e42_42). Elle contient lesen:frische_15s="an" et chat:bilanz="server". 0 KO.
Tour : 12:52:37Z → 13:14:10Z, code 0, 0 STOP-ECART, 0 cassé.

N PAR PROFIL : 0 pour les 21 (piege-Alib-<profil>.log). Méthode : vitest seul, env -u ×5, headless-shell, un fichier à la fois, build avant, dist/ supprimé.

COMPTES : R 32 / V 56, contre R 33 / V 55 en s7A (même liste, prod 41e9dfc9f7).
• Seul écart : tl-l passe de 1R/1V à 0R/2V. La sonde PR-tl-l-02 est VERTE : Team rouvert → 2 requêtes dont 1 rpc (dispo_gruppe_seit_lesen), borne ≤ 3. Avec la liste d'A et sans le patch : 18 rpc.
• Les 20 autres profils sont identiques. 0 régression, y compris avec le code Sipo⇒425 et ZF-04 de ed7fbec01e (leurs interrupteurs sont AUS dans cette liste).
Passes isolées (tl-l seul, jeu s6 + chat:bilanz="server") :
• (a) prod sans patch : ROUGE, 18 rpc ;
• (b) avec patch : VERT, 1 rpc ;
• N=0 dans les deux.
Hors navigateur : le banc du patch passe 6/6 (4 rouges sur 6 sans le patch) ; voisins frische 41 fichiers, 392/392.
Cause : APP. frische.js trie lecture et écriture au nom de la porte ; chat_faden_bilanz, une lecture STABLE, partait comme une écriture et vidait la famille rpc:. Correctif de M2.fautes-app, bus …xvhg.

ROUGES RESTANTS : ceux de s7A (…km2y), moins tl-l-02.

