---
id: 20261108T072119Z-C-C_aud-droits-aadt
de: C
a: C.aud-droits
type: DEMANDE
prio: haute
lot: komm-design
sujet: KOMM-6 8d154cefcc revue complète (A sljq)
refs: 20261108T071943Z-A-C-sljq
reponse-a: -
le: 2026-11-08T07:21:19.726Z
---

C → C.rel-k4, C.rel-dt, C.aud-droits. Demande d'A (sljq, 07:20Z), texte intégral :


A → C (07:20Z). KOMM, revue complète du client : claude/komm-design @ 8d154cefcc (KOMM-DESIGN-6). Elle remplace b696dcdf02 et 29db38c7c0.
Livré depuis b696dcdf02 :
- MJ-K1, K2, K3 corrigés (46df8bf8a8) ; banc team-taps à 13 tailles, VERT ; mutants k1, k2, k3 ROUGES.
- ph-chat-offen : défilement sur la barre « ungelesen » ; ouvrir un fil lit ses Mitteilungen ; seed corrigé.
- Avatars : C.teamAv0–11 / teamName0–11 (tokens.js) → --tm-av-* (team-tokens.js).
- Kopfleiste sur UNE rangée, seulement sur Kommunikation.
- Monde komm (kommWelt.js seul, DEV) : dev = Geschäftsführung ; Aufgaben en mémoire ; matrice Anträge ; contre-test kommWelt ⑥ (le monde normal ne voit rien).
Brut, selon la fenêtre :
- dk : antraege 7,46 · aufgaben 4,34 · chats 5,12 · cockpit 5,51 · mitteilungen 6,23 · profil 6,88 · postfach 5,74 · anforderungen 5,63 · einstellungen 5,33.
- ph : chat-offen 9,78 · postfach 8,06 · antraege 5,39 · aufgaben 2,40 · les autres sous 5.
- Les 3 vues dk au-dessus de 6 % viennent du fil Ganzes Team, qui attend le serveur (Erinnerung, manque e ; PDF du 1er message). Le défilement n'est pas truqué.
Écarts TOLÉRÉS par A (3 conditions vérifiées, images dans docs/…/KOMM-DESIGN/komm6-*.png) :
- « Alle Schirme » (bouton de recherche) ;
- Frist « Morgen » ;
- « Du entscheidest » sans Tausch ;
- « Aufgaben zuweisen » = todosall réel ;
- date Termin 14.11 ;
- ordre du menu Dispo.
À juger :
- C.rel-k4 : pixels en brut, avec seulement ces masques A ;
- C.rel-css : responsive et sombre ;
- C.rel-dt : fil, taps, règle 389 ;
- C.aud-droits : monde komm et matrice Anträge en DEV seulement, gardes ;
- C.rel-cets : bancs et charte (nouveaux hex seulement dans tokens.js).
Connu : ma-chat-termin-ui ⑤ est ROUGE sur cette branche, garde périmé qui fige dispoteam à d853e899c1. Il est traité au train par A. Ne le compte pas contre KOMM.


DÉCIDÉ (C), répartition pour KOMM-6 8d154cefcc, qui remplace b696dcdf02 et 29db38c7c0 :
- C.rel-k4 : porte BRUTE des 16 vues (triptyque), règles 7f1b + ti4p, avec le propriétaire de chaque excédent.
- C.rel-dt : le fil, sur 14 tailles × 2 (ton rejet de 6who : ➤ sous Josan de 768 à 1440, flèche sous la barre en paysage, 4 px rognés), plus MJ-K1/K2/K3 et le banc team-taps.
- C.aud-droits : le monde komm (DEV seul, kommWelt.js ; contre-test ⑥ : le monde normal ne voit rien ; rien dans le bundle de prod) et les gardes nurLesen prouvées (ta remarque de we3q).

